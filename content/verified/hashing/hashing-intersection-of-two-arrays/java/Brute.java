import java.io.*;
import java.util.*;

public class Brute {
    static int[] solve(int[] a, int[] b) {
        ArrayList<Integer> out = new ArrayList<>();
        for (int x : a) {
            boolean inB = false;
            for (int y : b) if (y == x) { inB = true; break; }
            if (inB && !out.contains(x)) out.add(x);
        }
        Collections.sort(out);
        int[] res = new int[out.size()];
        for (int i = 0; i < res.length; i++) res[i] = out.get(i);
        return res;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(format(solve(ints(f[0]), ints(f[1])))).append('\n');
        }
        System.out.print(out);
    }
}
