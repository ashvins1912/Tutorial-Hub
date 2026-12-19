import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] a, int[] b) {
        TreeSet<Integer> sa = new TreeSet<>();
        for (int x : a) sa.add(x);
        TreeSet<Integer> sb = new TreeSet<>();
        for (int y : b) sb.add(y);
        sa.retainAll(sb);
        int[] res = new int[sa.size()];
        int i = 0;
        for (int x : sa) res[i++] = x;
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
