import java.io.*;
import java.util.*;

public class Brute {
    static class BSTIterator {
        ArrayList<Integer> rest = new ArrayList<>();

        BSTIterator(int[] values) {
            for (int v : values) rest.add(v);
            Collections.sort(rest);
        }

        int next() { return rest.isEmpty() ? -1 : rest.remove(0); }

        boolean hasNext() { return !rest.isEmpty(); }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            BSTIterator obj = new BSTIterator(ints(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "next": { res.add(String.valueOf(obj.next())); break; }
                case "hasNext": { res.add(String.valueOf(obj.hasNext())); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
