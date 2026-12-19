import java.io.*;
import java.util.*;

public class Optimal {
    static String solve(String s) {
        char[] c = s.toCharArray();
        int n = c.length, w = 0, i = 0;
        while (i < n) {
            int j = i;
            while (j < n && s.charAt(j) == s.charAt(i)) j++;
            c[w++] = s.charAt(i);
            if (j - i > 1)
                for (char d : Integer.toString(j - i).toCharArray()) c[w++] = d;
            i = j;
        }
        return new String(c, 0, w);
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
            out.append(solve(f[0])).append('\n');
        }
        System.out.print(out);
    }
}
